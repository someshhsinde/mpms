import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase admin client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-2739cc50/health", (c) => {
  return c.json({ status: "ok" });
});

// Authentication endpoints
app.post("/make-server-2739cc50/auth/signup", async (c) => {
  try {
    const { email, password, name, role, department, shift } = await c.req.json();
    
    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role, department, shift },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log('Supabase auth error during signup:', error);
      return c.json({ error: error.message }, 400);
    }

    if (!data.user) {
      return c.json({ error: 'Failed to create user' }, 400);
    }

    // Store additional user data in KV store
    const userData = {
      id: data.user.id,
      email: data.user.email,
      name,
      role,
      department: department || 'General',
      shift: shift || 'Day',
      created_at: new Date().toISOString()
    };

    await kv.set(`user_${data.user.id}`, userData);

    // Add to users list
    const users = await kv.get('users') || [];
    users.push(userData);
    await kv.set('users', users);

    return c.json(userData, 201);
  } catch (error) {
    console.log('Error during signup:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

app.get("/make-server-2739cc50/auth/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (error || !user) {
      console.log('Authorization error while fetching profile:', error);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get user data from KV store
    const userData = await kv.get(`user_${user.id}`);
    if (!userData) {
      return c.json({ error: 'User profile not found' }, 404);
    }

    return c.json(userData);
  } catch (error) {
    console.log('Error fetching user profile:', error);
    return c.json({ error: 'Failed to fetch user profile' }, 500);
  }
});

// User management endpoints (Admin only)
app.get("/make-server-2739cc50/users", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Check if user is admin
    const userData = await kv.get(`user_${user.id}`);
    if (!userData || userData.role !== 'admin') {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }

    const users = await kv.get('users') || [];
    return c.json(users);
  } catch (error) {
    console.log('Error fetching users:', error);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

app.put("/make-server-2739cc50/users/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Check if user is admin
    const userData = await kv.get(`user_${user.id}`);
    if (!userData || userData.role !== 'admin') {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }

    const userId = c.req.param('id');
    const updates = await c.req.json();
    
    // Update user data
    const existingUser = await kv.get(`user_${userId}`);
    if (!existingUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const updatedUser = { ...existingUser, ...updates };
    await kv.set(`user_${userId}`, updatedUser);

    // Update in users list
    const users = await kv.get('users') || [];
    const userIndex = users.findIndex((u: any) => u.id === userId);
    if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      await kv.set('users', users);
    }

    return c.json(updatedUser);
  } catch (error) {
    console.log('Error updating user:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

app.delete("/make-server-2739cc50/users/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Check if user is admin
    const userData = await kv.get(`user_${user.id}`);
    if (!userData || userData.role !== 'admin') {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }

    const userId = c.req.param('id');
    
    // Delete from Supabase Auth
    const { error: deleteError } = await supabase.auth.admin.deleteUser(userId);
    if (deleteError) {
      console.log('Error deleting user from Supabase:', deleteError);
      return c.json({ error: 'Failed to delete user' }, 500);
    }

    // Delete from KV store
    await kv.del(`user_${userId}`);

    // Remove from users list
    const users = await kv.get('users') || [];
    const filteredUsers = users.filter((u: any) => u.id !== userId);
    await kv.set('users', filteredUsers);

    return c.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.log('Error deleting user:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

// Dashboard Overview Endpoints
app.get("/make-server-2739cc50/dashboard/stats", async (c) => {
  try {
    const stats = await kv.get('dashboard_stats') || {
      totalInmates: 2847,
      activeCameras: { active: 324, total: 328 },
      aiAlerts24h: 47,
      systemHealth: 99.2,
      lastUpdated: new Date().toISOString()
    };
    return c.json(stats);
  } catch (error) {
    console.log('Error fetching dashboard stats:', error);
    return c.json({ error: 'Failed to fetch dashboard stats' }, 500);
  }
});

app.get("/make-server-2739cc50/dashboard/incidents/recent", async (c) => {
  try {
    const incidents = await kv.get('recent_incidents') || [];
    return c.json(incidents);
  } catch (error) {
    console.log('Error fetching recent incidents:', error);
    return c.json({ error: 'Failed to fetch recent incidents' }, 500);
  }
});

app.get("/make-server-2739cc50/dashboard/risk-assessment", async (c) => {
  try {
    const riskAssessment = await kv.get('zone_risk_assessment') || [];
    return c.json(riskAssessment);
  } catch (error) {
    console.log('Error fetching risk assessment:', error);
    return c.json({ error: 'Failed to fetch risk assessment' }, 500);
  }
});

// Surveillance Monitor Endpoints
app.get("/make-server-2739cc50/cameras", async (c) => {
  try {
    const cameras = await kv.get('cameras') || [];
    return c.json(cameras);
  } catch (error) {
    console.log('Error fetching cameras:', error);
    return c.json({ error: 'Failed to fetch cameras' }, 500);
  }
});

app.get("/make-server-2739cc50/cameras/:id/detections", async (c) => {
  try {
    const cameraId = c.req.param('id');
    const detections = await kv.get(`camera_detections_${cameraId}`) || [];
    return c.json(detections);
  } catch (error) {
    console.log('Error fetching camera detections:', error);
    return c.json({ error: 'Failed to fetch camera detections' }, 500);
  }
});

// RTSP Stream Management
app.get("/make-server-2739cc50/rtsp/test/:cameraId", async (c) => {
  try {
    const cameraId = c.req.param('cameraId');
    const cameras = await kv.get('cameras') || [];
    const camera = cameras.find((cam: any) => cam.id === cameraId);
    
    if (!camera || camera.type !== 'rtsp') {
      return c.json({ error: 'RTSP camera not found' }, 404);
    }

    // Simulate RTSP connection test
    const testResult = {
      cameraId,
      streamUrl: camera.streamUrl,
      status: 'success',
      connectionTime: Math.random() * 2000 + 500, // 500-2500ms
      resolution: camera.resolution,
      fps: camera.fps,
      codec: 'H.264',
      timestamp: new Date().toISOString(),
      bandwidth: `${Math.floor(Math.random() * 5000 + 2000)} kbps`,
      latency: `${Math.floor(Math.random() * 200 + 50)} ms`
    };

    return c.json(testResult);
  } catch (error) {
    console.log('Error testing RTSP stream:', error);
    return c.json({ error: 'Failed to test RTSP stream' }, 500);
  }
});

app.post("/make-server-2739cc50/rtsp/configure", async (c) => {
  try {
    const { streamUrl, username, password, name, location } = await c.req.json();
    
    // Parse RTSP URL
    const urlParts = streamUrl.match(/rtsp:\/\/(.+):(.+)@(.+):(\d+)\/(.+)/);
    if (!urlParts) {
      return c.json({ error: 'Invalid RTSP URL format' }, 400);
    }

    const [, urlUsername, urlPassword, ip, port, streamPath] = urlParts;
    
    const cameras = await kv.get('cameras') || [];
    const newCameraId = `CAM-RTSP-${String(cameras.filter((c: any) => c.type === 'rtsp').length + 1).padStart(3, '0')}`;
    
    const newCamera = {
      id: newCameraId,
      name: name || `RTSP Camera ${ip}`,
      location: location || 'External',
      status: 'active',
      type: 'rtsp',
      resolution: '1920x1080',
      features: ['rtsp_streaming', 'motion_detection'],
      lastMaintenance: new Date().toISOString().split('T')[0],
      aiEnabled: true,
      zone: location || 'External',
      streamUrl,
      credentials: { username: username || urlUsername, password: password || urlPassword },
      ip,
      port: parseInt(port),
      streamPath: `/${streamPath}`,
      fps: 25,
      alerts: 0
    };

    cameras.push(newCamera);
    await kv.set('cameras', cameras);

    return c.json(newCamera, 201);
  } catch (error) {
    console.log('Error configuring RTSP camera:', error);
    return c.json({ error: 'Failed to configure RTSP camera' }, 500);
  }
});

// System Insights API
app.get("/make-server-2739cc50/system/insights", async (c) => {
  try {
    const insights = await kv.get('system_insights') || [
      {
        id: 1,
        type: 'trend',
        title: 'Incident Rate Decreasing',
        description: 'Overall incident rate down 23% this month',
        impact: 'positive',
        confidence: 87,
        timestamp: new Date().toISOString()
      },
      {
        id: 2,
        type: 'anomaly',
        title: 'Unusual Activity Pattern',
        description: 'Increased movement in Cell Block A after hours',
        impact: 'warning',
        confidence: 72,
        timestamp: new Date().toISOString()
      },
      {
        id: 3,
        type: 'optimization',
        title: 'Resource Optimization',
        description: 'Guard patrol efficiency can be improved by 15%',
        impact: 'neutral',
        confidence: 91,
        timestamp: new Date().toISOString()
      }
    ];
    
    return c.json(insights);
  } catch (error) {
    console.log('Error fetching system insights:', error);
    return c.json({ error: 'Failed to fetch system insights' }, 500);
  }
});

// Custom Fields API
app.get("/make-server-2739cc50/custom-fields", async (c) => {
  try {
    const customFields = await kv.get('custom_fields') || [];
    return c.json(customFields);
  } catch (error) {
    console.log('Error fetching custom fields:', error);
    return c.json({ error: 'Failed to fetch custom fields' }, 500);
  }
});

app.post("/make-server-2739cc50/custom-fields", async (c) => {
  try {
    const fieldData = await c.req.json();
    const customFields = await kv.get('custom_fields') || [];
    
    const newField = {
      id: Date.now().toString(),
      ...fieldData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    customFields.push(newField);
    await kv.set('custom_fields', customFields);
    
    return c.json(newField, 201);
  } catch (error) {
    console.log('Error creating custom field:', error);
    return c.json({ error: 'Failed to create custom field' }, 500);
  }
});

app.put("/make-server-2739cc50/custom-fields/:id", async (c) => {
  try {
    const fieldId = c.req.param('id');
    const updates = await c.req.json();
    
    const customFields = await kv.get('custom_fields') || [];
    const fieldIndex = customFields.findIndex((field: any) => field.id === fieldId);
    
    if (fieldIndex === -1) {
      return c.json({ error: 'Custom field not found' }, 404);
    }
    
    customFields[fieldIndex] = {
      ...customFields[fieldIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set('custom_fields', customFields);
    
    return c.json(customFields[fieldIndex]);
  } catch (error) {
    console.log('Error updating custom field:', error);
    return c.json({ error: 'Failed to update custom field' }, 500);
  }
});

app.delete("/make-server-2739cc50/custom-fields/:id", async (c) => {
  try {
    const fieldId = c.req.param('id');
    
    const customFields = await kv.get('custom_fields') || [];
    const filteredFields = customFields.filter((field: any) => field.id !== fieldId);
    
    if (filteredFields.length === customFields.length) {
      return c.json({ error: 'Custom field not found' }, 404);
    }
    
    await kv.set('custom_fields', filteredFields);
    
    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting custom field:', error);
    return c.json({ error: 'Failed to delete custom field' }, 500);
  }
});

// System Configuration API
app.get("/make-server-2739cc50/system/configs", async (c) => {
  try {
    const configs = await kv.get('system_configs') || [];
    return c.json(configs);
  } catch (error) {
    console.log('Error fetching system configs:', error);
    return c.json({ error: 'Failed to fetch system configs' }, 500);
  }
});

app.put("/make-server-2739cc50/system/configs", async (c) => {
  try {
    const { category, key, value } = await c.req.json();
    
    const configs = await kv.get('system_configs') || [];
    let updated = false;
    
    for (let config of configs) {
      if (config.category === category) {
        const setting = config.settings.find((s: any) => s.key === key);
        if (setting) {
          setting.value = value;
          updated = true;
          break;
        }
      }
    }
    
    if (updated) {
      await kv.set('system_configs', configs);
      return c.json({ success: true });
    } else {
      return c.json({ error: 'Configuration not found' }, 404);
    }
  } catch (error) {
    console.log('Error updating system config:', error);
    return c.json({ error: 'Failed to update system config' }, 500);
  }
});

// Visitor Management API
app.get("/make-server-2739cc50/visitors", async (c) => {
  try {
    const visitors = await kv.get('visitors') || [];
    return c.json(visitors);
  } catch (error) {
    console.log('Error fetching visitors:', error);
    return c.json({ error: 'Failed to fetch visitors' }, 500);
  }
});

app.post("/make-server-2739cc50/visitors", async (c) => {
  try {
    const visitorData = await c.req.json();
    const visitors = await kv.get('visitors') || [];
    
    const newVisitor = {
      id: Date.now().toString(),
      ...visitorData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    visitors.push(newVisitor);
    await kv.set('visitors', visitors);
    
    return c.json(newVisitor, 201);
  } catch (error) {
    console.log('Error creating visitor:', error);
    return c.json({ error: 'Failed to create visitor' }, 500);
  }
});

// Cell Management API
app.get("/make-server-2739cc50/cells", async (c) => {
  try {
    const cells = await kv.get('cells') || [];
    return c.json(cells);
  } catch (error) {
    console.log('Error fetching cells:', error);
    return c.json({ error: 'Failed to fetch cells' }, 500);
  }
});

app.post("/make-server-2739cc50/cells", async (c) => {
  try {
    const cellData = await c.req.json();
    const cells = await kv.get('cells') || [];
    
    const newCell = {
      id: Date.now().toString(),
      ...cellData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    cells.push(newCell);
    await kv.set('cells', cells);
    
    return c.json(newCell, 201);
  } catch (error) {
    console.log('Error creating cell:', error);
    return c.json({ error: 'Failed to create cell' }, 500);
  }
});

// Reports API
app.get("/make-server-2739cc50/reports", async (c) => {
  try {
    const reports = await kv.get('reports') || [];
    return c.json(reports);
  } catch (error) {
    console.log('Error fetching reports:', error);
    return c.json({ error: 'Failed to fetch reports' }, 500);
  }
});

app.post("/make-server-2739cc50/reports/generate", async (c) => {
  try {
    const reportConfig = await c.req.json();
    
    // Simulate report generation
    const newReport = {
      id: Date.now().toString(),
      ...reportConfig,
      status: 'generating',
      createdAt: new Date().toISOString(),
      progress: 0
    };
    
    const reports = await kv.get('reports') || [];
    reports.push(newReport);
    await kv.set('reports', reports);
    
    return c.json(newReport, 201);
  } catch (error) {
    console.log('Error generating report:', error);
    return c.json({ error: 'Failed to generate report' }, 500);
  }
});

app.get("/make-server-2739cc50/surveillance/alerts", async (c) => {
  try {
    const alerts = await kv.get('surveillance_alerts') || [];
    return c.json(alerts);
  } catch (error) {
    console.log('Error fetching surveillance alerts:', error);
    return c.json({ error: 'Failed to fetch surveillance alerts' }, 500);
  }
});

// Incident Management Endpoints
app.get("/make-server-2739cc50/incidents", async (c) => {
  try {
    const { status, severity } = c.req.query();
    const incidents = await kv.get('incidents') || [];
    
    let filtered = incidents;
    if (status && status !== 'all') {
      filtered = filtered.filter((incident: any) => incident.status === status);
    }
    if (severity && severity !== 'all') {
      filtered = filtered.filter((incident: any) => incident.severity === severity);
    }
    
    return c.json(filtered);
  } catch (error) {
    console.log('Error fetching incidents:', error);
    return c.json({ error: 'Failed to fetch incidents' }, 500);
  }
});

app.post("/make-server-2739cc50/incidents", async (c) => {
  try {
    const incident = await c.req.json();
    const incidents = await kv.get('incidents') || [];
    
    const newIncident = {
      ...incident,
      id: `INC-${new Date().getFullYear()}-${String(incidents.length + 1).padStart(3, '0')}`,
      time: new Date().toISOString(),
      status: 'pending'
    };
    
    incidents.push(newIncident);
    await kv.set('incidents', incidents);
    
    return c.json(newIncident, 201);
  } catch (error) {
    console.log('Error creating incident:', error);
    return c.json({ error: 'Failed to create incident' }, 500);
  }
});

app.put("/make-server-2739cc50/incidents/:id", async (c) => {
  try {
    const incidentId = c.req.param('id');
    const updates = await c.req.json();
    const incidents = await kv.get('incidents') || [];
    
    const incidentIndex = incidents.findIndex((inc: any) => inc.id === incidentId);
    if (incidentIndex === -1) {
      return c.json({ error: 'Incident not found' }, 404);
    }
    
    incidents[incidentIndex] = { ...incidents[incidentIndex], ...updates };
    await kv.set('incidents', incidents);
    
    return c.json(incidents[incidentIndex]);
  } catch (error) {
    console.log('Error updating incident:', error);
    return c.json({ error: 'Failed to update incident' }, 500);
  }
});

// Inmate Tracking Endpoints
app.get("/make-server-2739cc50/inmates", async (c) => {
  try {
    const { search, zone } = c.req.query();
    const inmates = await kv.get('inmates') || [];
    
    let filtered = inmates;
    if (search) {
      filtered = filtered.filter((inmate: any) => 
        inmate.name.toLowerCase().includes(search.toLowerCase()) ||
        inmate.id.includes(search)
      );
    }
    if (zone && zone !== 'all') {
      filtered = filtered.filter((inmate: any) => inmate.currentZone === zone);
    }
    
    return c.json(filtered);
  } catch (error) {
    console.log('Error fetching inmates:', error);
    return c.json({ error: 'Failed to fetch inmates' }, 500);
  }
});

app.get("/make-server-2739cc50/inmates/:id", async (c) => {
  try {
    const inmateId = c.req.param('id');
    const inmates = await kv.get('inmates') || [];
    const inmate = inmates.find((inm: any) => inm.id === inmateId);
    
    if (!inmate) {
      return c.json({ error: 'Inmate not found' }, 404);
    }
    
    return c.json(inmate);
  } catch (error) {
    console.log('Error fetching inmate:', error);
    return c.json({ error: 'Failed to fetch inmate' }, 500);
  }
});

app.put("/make-server-2739cc50/inmates/:id/location", async (c) => {
  try {
    const inmateId = c.req.param('id');
    const { currentZone, lastSeen } = await c.req.json();
    const inmates = await kv.get('inmates') || [];
    
    const inmateIndex = inmates.findIndex((inm: any) => inm.id === inmateId);
    if (inmateIndex === -1) {
      return c.json({ error: 'Inmate not found' }, 404);
    }
    
    inmates[inmateIndex] = {
      ...inmates[inmateIndex],
      currentZone,
      lastSeen: lastSeen || new Date().toISOString()
    };
    
    await kv.set('inmates', inmates);
    return c.json(inmates[inmateIndex]);
  } catch (error) {
    console.log('Error updating inmate location:', error);
    return c.json({ error: 'Failed to update inmate location' }, 500);
  }
});

app.get("/make-server-2739cc50/zones", async (c) => {
  try {
    const zones = await kv.get('zones') || [];
    return c.json(zones);
  } catch (error) {
    console.log('Error fetching zones:', error);
    return c.json({ error: 'Failed to fetch zones' }, 500);
  }
});

// System Status Endpoints
app.get("/make-server-2739cc50/system/metrics", async (c) => {
  try {
    const metrics = await kv.get('system_metrics') || [];
    return c.json(metrics);
  } catch (error) {
    console.log('Error fetching system metrics:', error);
    return c.json({ error: 'Failed to fetch system metrics' }, 500);
  }
});

app.get("/make-server-2739cc50/system/servers", async (c) => {
  try {
    const servers = await kv.get('server_status') || [];
    return c.json(servers);
  } catch (error) {
    console.log('Error fetching server status:', error);
    return c.json({ error: 'Failed to fetch server status' }, 500);
  }
});

app.get("/make-server-2739cc50/system/network", async (c) => {
  try {
    const network = await kv.get('network_metrics') || [];
    return c.json(network);
  } catch (error) {
    console.log('Error fetching network metrics:', error);
    return c.json({ error: 'Failed to fetch network metrics' }, 500);
  }
});

app.get("/make-server-2739cc50/system/ai-models", async (c) => {
  try {
    const aiModels = await kv.get('ai_models') || [];
    return c.json(aiModels);
  } catch (error) {
    console.log('Error fetching AI models:', error);
    return c.json({ error: 'Failed to fetch AI models' }, 500);
  }
});

app.get("/make-server-2739cc50/system/alerts", async (c) => {
  try {
    const alerts = await kv.get('system_alerts') || [];
    return c.json(alerts);
  } catch (error) {
    console.log('Error fetching system alerts:', error);
    return c.json({ error: 'Failed to fetch system alerts' }, 500);
  }
});

// Initialize default data
app.post("/make-server-2739cc50/initialize-data", async (c) => {
  try {
    // Demo users with their credentials
    const demoUsersData = [
      {
        email: 'admin@prison.gov',
        password: 'admin123',
        name: 'System Administrator',
        role: 'admin',
        department: 'Administration',
        shift: 'day'
      },
      {
        email: 'security@prison.gov',
        password: 'security123',
        name: 'Security Officer',
        role: 'security_officer',
        department: 'Security',
        shift: 'day'
      },
      {
        email: 'supervisor@prison.gov',
        password: 'supervisor123',
        name: 'Shift Supervisor',
        role: 'supervisor',
        department: 'Operations',
        shift: 'evening'
      },
      {
        email: 'guard@prison.gov',
        password: 'guard123',
        name: 'Prison Guard',
        role: 'guard',
        department: 'Security',
        shift: 'night'
      }
    ];

    // Create demo users in Supabase Auth and store their profiles
    const demoUsers = [];
    for (const userData of demoUsersData) {
      try {
        // Check if user already exists
        const { data: existingUsers } = await supabase.auth.admin.listUsers();
        const existingUser = existingUsers.users.find(u => u.email === userData.email);
        
        let userId;
        if (existingUser) {
          console.log(`Demo user ${userData.email} already exists, using existing user`);
          userId = existingUser.id;
        } else {
          // Create user in Supabase Auth
          const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: userData.email,
            password: userData.password,
            user_metadata: { 
              name: userData.name, 
              role: userData.role,
              department: userData.department,
              shift: userData.shift
            },
            email_confirm: true
          });

          if (authError) {
            console.log(`Error creating demo user ${userData.email}:`, authError);
            continue; // Skip this user and continue with others
          }
          
          userId = authData.user?.id;
          console.log(`Created demo user ${userData.email} with ID ${userId}`);
        }

        if (userId) {
          // Create user profile
          const userProfile = {
            id: userId,
            email: userData.email,
            name: userData.name,
            role: userData.role,
            department: userData.department,
            shift: userData.shift,
            created_at: new Date().toISOString()
          };

          demoUsers.push(userProfile);
          await kv.set(`user_${userId}`, userProfile);
        }
      } catch (error) {
        console.log(`Error processing demo user ${userData.email}:`, error);
        // Continue with other users
      }
    }

    // Store demo users list
    await kv.set('users', demoUsers);

    // Initialize dashboard stats
    await kv.set('dashboard_stats', {
      totalInmates: 2847,
      activeCameras: { active: 324, total: 328 },
      aiAlerts24h: 47,
      systemHealth: 99.2,
      lastUpdated: new Date().toISOString()
    });

    // Initialize recent incidents
    await kv.set('recent_incidents', [
      { id: 1, type: 'Violence Detected', location: 'Cell Block C', time: '2 mins ago', severity: 'high', status: 'Active' },
      { id: 2, type: 'Unauthorized Access', location: 'Corridor 7', time: '15 mins ago', severity: 'medium', status: 'Investigating' },
      { id: 3, type: 'Medical Emergency', location: 'Recreation Area', time: '1 hour ago', severity: 'high', status: 'Resolved' },
      { id: 4, type: 'Contraband Alert', location: 'Cell Block A', time: '2 hours ago', severity: 'medium', status: 'Investigating' },
    ]);

    // Initialize zone risk assessment
    await kv.set('zone_risk_assessment', [
      { zone: 'Cell Block A', risk: 85, inmates: 234 },
      { zone: 'Cell Block B', risk: 42, inmates: 198 },
      { zone: 'Cell Block C', risk: 73, inmates: 256 },
      { zone: 'Recreation Area', risk: 67, inmates: 89 },
      { zone: 'Dining Hall', risk: 38, inmates: 312 },
    ]);

    // Initialize inmates data
    await kv.set('inmates', [
      {
        id: 'INM-2024-001',
        name: 'John Doe',
        age: 28,
        securityLevel: 'medium',
        currentZone: 'Cell Block A',
        cellNumber: '101',
        lastSeen: new Date().toISOString(),
        status: 'active',
        entryDate: '2024-01-15',
        sentence: '5 years',
        charges: ['Assault', 'Theft'],
        medicalNotes: 'None',
        behaviorScore: 75
      },
      {
        id: 'INM-2024-002',
        name: 'Mike Smith',
        age: 34,
        securityLevel: 'high',
        currentZone: 'Cell Block C',
        cellNumber: '301',
        lastSeen: new Date(Date.now() - 30000).toISOString(),
        status: 'active',
        entryDate: '2023-08-22',
        sentence: '12 years',
        charges: ['Armed Robbery', 'Assault'],
        medicalNotes: 'Diabetes medication required',
        behaviorScore: 45
      },
      {
        id: 'INM-2024-003',
        name: 'Robert Johnson',
        age: 31,
        securityLevel: 'low',
        currentZone: 'Recreation Area',
        cellNumber: '201',
        lastSeen: new Date(Date.now() - 120000).toISOString(),
        status: 'active',
        entryDate: '2024-03-10',
        sentence: '2 years',
        charges: ['Drug Possession'],
        medicalNotes: 'None',
        behaviorScore: 88
      }
    ]);

    // Initialize zones
    await kv.set('zones', [
      { id: 'zone-1', name: 'Cell Block A', type: 'housing', capacity: 250, currentOccupancy: 234, securityLevel: 'medium' },
      { id: 'zone-2', name: 'Cell Block B', type: 'housing', capacity: 200, currentOccupancy: 198, securityLevel: 'low' },
      { id: 'zone-3', name: 'Cell Block C', type: 'housing', capacity: 280, currentOccupancy: 256, securityLevel: 'high' },
      { id: 'zone-4', name: 'Recreation Area', type: 'common', capacity: 150, currentOccupancy: 89, securityLevel: 'medium' },
      { id: 'zone-5', name: 'Dining Hall', type: 'common', capacity: 400, currentOccupancy: 312, securityLevel: 'medium' },
      { id: 'zone-6', name: 'Medical Wing', type: 'medical', capacity: 50, currentOccupancy: 12, securityLevel: 'low' },
      { id: 'zone-7', name: 'Visitation Center', type: 'visitor', capacity: 80, currentOccupancy: 24, securityLevel: 'low' }
    ]);

    // Initialize cameras
    await kv.set('cameras', [
      {
        id: 'CAM-001',
        name: 'Cell Block A - Corridor 1',
        location: 'Cell Block A',
        status: 'active',
        type: 'fixed',
        resolution: '4K',
        features: ['night_vision', 'motion_detection', 'facial_recognition'],
        lastMaintenance: '2024-08-20',
        aiEnabled: true,
        zone: 'Cell Block A'
      },
      {
        id: 'CAM-002',
        name: 'Cell Block A - Corridor 2',
        location: 'Cell Block A',
        status: 'active',
        type: 'ptz',
        resolution: '4K',
        features: ['night_vision', 'motion_detection', 'zoom'],
        lastMaintenance: '2024-08-18',
        aiEnabled: true,
        zone: 'Cell Block A'
      },
      {
        id: 'CAM-003',
        name: 'Recreation Area - Main',
        location: 'Recreation Area',
        status: 'maintenance',
        type: 'fixed',
        resolution: '1080p',
        features: ['motion_detection'],
        lastMaintenance: '2024-08-10',
        aiEnabled: false,
        zone: 'Recreation Area'
      },
      {
        id: 'CAM-004',
        name: 'Entrance Gate',
        location: 'Main Entrance',
        status: 'active',
        type: 'fixed',
        resolution: '4K',
        features: ['night_vision', 'license_plate_recognition', 'facial_recognition'],
        lastMaintenance: '2024-08-25',
        aiEnabled: true,
        zone: 'Main Entrance'
      },
      {
        id: 'CAM-RTSP-001',
        name: 'IP Camera - External RTSP',
        location: 'External Monitoring',
        status: 'active',
        type: 'rtsp',
        resolution: '1920x1080',
        features: ['night_vision', 'motion_detection', 'rtsp_streaming'],
        lastMaintenance: '2024-08-30',
        aiEnabled: true,
        zone: 'External Monitoring',
        streamUrl: 'rtsp://admin:Viresh%401@103.129.101.149:554/h264/ch1/main/av_stream',
        credentials: { username: 'admin', password: 'Viresh@1' },
        ip: '103.129.101.149',
        port: 554,
        streamPath: '/h264/ch1/main/av_stream',
        fps: 25,
        alerts: 0
      }
    ]);

    // Initialize system metrics
    await kv.set('system_metrics', [
      { timestamp: new Date().toISOString(), cpu: 45, memory: 67, disk: 23, network: 156 },
      { timestamp: new Date(Date.now() - 300000).toISOString(), cpu: 42, memory: 65, disk: 23, network: 143 },
      { timestamp: new Date(Date.now() - 600000).toISOString(), cpu: 48, memory: 69, disk: 23, network: 178 }
    ]);

    // Initialize server status
    await kv.set('server_status', [
      { name: 'Auth Server', status: 'online', uptime: '99.9%', lastCheck: new Date().toISOString() },
      { name: 'Database Server', status: 'online', uptime: '99.8%', lastCheck: new Date().toISOString() },
      { name: 'AI Processing Server', status: 'online', uptime: '98.5%', lastCheck: new Date().toISOString() },
      { name: 'Video Storage Server', status: 'warning', uptime: '95.2%', lastCheck: new Date().toISOString() }
    ]);

    // Initialize network metrics
    await kv.set('network_metrics', [
      { interface: 'eth0', status: 'active', bandwidth: '1 Gbps', usage: '45%' },
      { interface: 'eth1', status: 'active', bandwidth: '10 Gbps', usage: '23%' },
      { interface: 'wifi0', status: 'active', bandwidth: '300 Mbps', usage: '67%' }
    ]);

    // Initialize AI models
    await kv.set('ai_models', [
      { name: 'Violence Detection', status: 'active', accuracy: '94.2%', lastUpdate: '2024-08-25' },
      { name: 'Weapon Detection', status: 'active', accuracy: '96.8%', lastUpdate: '2024-08-20' },
      { name: 'Facial Recognition', status: 'active', accuracy: '98.1%', lastUpdate: '2024-08-28' },
      { name: 'Behavior Analysis', status: 'training', accuracy: '89.3%', lastUpdate: '2024-08-15' }
    ]);

    // Initialize system alerts
    await kv.set('system_alerts', [
      { id: 1, type: 'warning', message: 'Video Storage Server experiencing high load', timestamp: new Date().toISOString(), resolved: false },
      { id: 2, type: 'info', message: 'Scheduled maintenance completed on CAM-003', timestamp: new Date(Date.now() - 3600000).toISOString(), resolved: true },
      { id: 3, type: 'error', message: 'Network connectivity issue resolved', timestamp: new Date(Date.now() - 7200000).toISOString(), resolved: true }
    ]);

    // Initialize surveillance alerts
    await kv.set('surveillance_alerts', [
      { id: 1, camera: 'CAM-001', type: 'Motion Detected', confidence: 89, timestamp: new Date().toISOString() },
      { id: 2, camera: 'CAM-002', type: 'Unauthorized Person', confidence: 76, timestamp: new Date(Date.now() - 300000).toISOString() },
      { id: 3, camera: 'CAM-004', type: 'Violence Detected', confidence: 94, timestamp: new Date(Date.now() - 600000).toISOString() }
    ]);

    return c.json({ 
      message: 'Data initialized successfully',
      demoUsersCreated: demoUsers.length,
      demoCredentials: demoUsersData.map(u => ({ email: u.email, password: u.password, role: u.role }))
    });
  } catch (error) {
    console.log('Error initializing data:', error);
    return c.json({ error: 'Failed to initialize data' }, 500);
  }
});

// Create demo users endpoint
app.post("/make-server-2739cc50/create-demo-users", async (c) => {
  try {
    // Demo users with their credentials
    const demoUsersData = [
      {
        email: 'admin@prison.gov',
        password: 'admin123',
        name: 'System Administrator',
        role: 'admin',
        department: 'Administration',
        shift: 'day'
      },
      {
        email: 'security@prison.gov',
        password: 'security123',
        name: 'Security Officer',
        role: 'security_officer',
        department: 'Security',
        shift: 'day'
      },
      {
        email: 'supervisor@prison.gov',
        password: 'supervisor123',
        name: 'Shift Supervisor',
        role: 'supervisor',
        department: 'Operations',
        shift: 'evening'
      },
      {
        email: 'guard@prison.gov',
        password: 'guard123',
        name: 'Prison Guard',
        role: 'guard',
        department: 'Security',
        shift: 'night'
      }
    ];

    const createdUsers = [];
    const errors = [];

    for (const userData of demoUsersData) {
      try {
        // Check if user already exists
        const { data: existingUsers } = await supabase.auth.admin.listUsers();
        const existingUser = existingUsers.users.find(u => u.email === userData.email);
        
        if (existingUser) {
          console.log(`Demo user ${userData.email} already exists`);
          // Still create/update the profile
          const userProfile = {
            id: existingUser.id,
            email: userData.email,
            name: userData.name,
            role: userData.role,
            department: userData.department,
            shift: userData.shift,
            created_at: existingUser.created_at
          };
          await kv.set(`user_${existingUser.id}`, userProfile);
          createdUsers.push({ email: userData.email, status: 'exists', id: existingUser.id });
        } else {
          // Create user in Supabase Auth
          const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: userData.email,
            password: userData.password,
            user_metadata: { 
              name: userData.name, 
              role: userData.role,
              department: userData.department,
              shift: userData.shift
            },
            email_confirm: true
          });

          if (authError) {
            console.log(`Error creating demo user ${userData.email}:`, authError);
            errors.push({ email: userData.email, error: authError.message });
            continue;
          }
          
          if (authData.user) {
            const userProfile = {
              id: authData.user.id,
              email: userData.email,
              name: userData.name,
              role: userData.role,
              department: userData.department,
              shift: userData.shift,
              created_at: new Date().toISOString()
            };

            await kv.set(`user_${authData.user.id}`, userProfile);
            createdUsers.push({ email: userData.email, status: 'created', id: authData.user.id });
            console.log(`Created demo user ${userData.email} with ID ${authData.user.id}`);
          }
        }
      } catch (error) {
        console.log(`Error processing demo user ${userData.email}:`, error);
        errors.push({ email: userData.email, error: error.message || 'Unknown error' });
      }
    }

    // Update users list
    const existingUsersList = await kv.get('users') || [];
    for (const createdUser of createdUsers) {
      if (createdUser.status === 'created') {
        const userProfile = await kv.get(`user_${createdUser.id}`);
        if (userProfile && !existingUsersList.find(u => u.id === createdUser.id)) {
          existingUsersList.push(userProfile);
        }
      }
    }
    await kv.set('users', existingUsersList);

    return c.json({
      message: `Demo users processed: ${createdUsers.length} successful, ${errors.length} errors`,
      users: createdUsers,
      errors: errors,
      credentials: demoUsersData.map(u => ({ email: u.email, password: u.password, role: u.role }))
    });
  } catch (error) {
    console.log('Error creating demo users:', error);
    return c.json({ error: 'Failed to create demo users' }, 500);
  }
});

Deno.serve(app.fetch);