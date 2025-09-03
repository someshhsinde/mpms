import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NotificationCenter, notificationService, notificationTemplates } from '@/utils/notificationService';
import { Bell, Send, Mail, MessageSquare, Users, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

const Notifications: React.FC = () => {
  const { t } = useTranslation();
  const [smsRecipient, setSmsRecipient] = useState('');
  const [smsMessage, setSmsMessage] = useState('');
  const [emailRecipient, setEmailRecipient] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [notificationType, setNotificationType] = useState('custom');

  // Test data for templates
  const testData = {
    visitor: {
      visitorName: 'John Doe',
      inmateName: 'Mike Smith',
      inmateId: 'INM001',
      date: '2024-09-01',
      time: '14:00',
      duration: 30,
      location: 'Visiting Room A'
    },
    incident: {
      id: 'INC001',
      type: 'Security Breach',
      severity: 'High',
      location: 'Block C',
      datetime: '2024-08-30 10:30',
      description: 'Unauthorized access attempt detected',
      involvedParties: [
        { name: 'John Doe', role: 'Inmate' },
        { name: 'Officer Smith', role: 'Security' }
      ],
      actionsTaken: 'Area secured, investigation initiated',
      reportedBy: 'Officer Johnson'
    }
  };

  const handleSendSMS = async () => {
    if (!smsRecipient || !smsMessage) {
      toast.error('Please enter recipient and message');
      return;
    }

    const success = await notificationService.sendSMS(smsRecipient, smsMessage);
    if (success) {
      setSmsRecipient('');
      setSmsMessage('');
    }
  };

  const handleSendEmail = async () => {
    if (!emailRecipient || !emailSubject || !emailBody) {
      toast.error('Please fill all email fields');
      return;
    }

    const success = await notificationService.sendEmail(emailRecipient, emailSubject, emailBody);
    if (success) {
      setEmailRecipient('');
      setEmailSubject('');
      setEmailBody('');
    }
  };

  const loadTemplate = (type: string) => {
    switch (type) {
      case 'visitor_approval':
        setSmsMessage(notificationTemplates.sms.visitorApproval(
          testData.visitor.visitorName,
          testData.visitor.date,
          testData.visitor.time
        ));
        break;
      case 'emergency':
        setSmsMessage(notificationTemplates.sms.emergencyAlert('Security Breach', 'Block C'));
        break;
      case 'visitor_email':
        const emailTemplate = notificationTemplates.email.visitorApprovalDetailed(testData.visitor);
        setEmailSubject(emailTemplate.subject);
        setEmailBody(emailTemplate.body);
        break;
      case 'incident_email':
        const incidentTemplate = notificationTemplates.email.incidentReport(testData.incident);
        setEmailSubject(incidentTemplate.subject);
        setEmailBody(incidentTemplate.body);
        break;
    }
  };

  const sendBroadcastNotification = () => {
    notificationService.sendPushNotification(
      'System Broadcast',
      'This is a test broadcast notification to all users',
      'info',
      'high'
    );
  };

  const sendEmergencyAlert = () => {
    notificationService.sendPushNotification(
      '🚨 EMERGENCY ALERT',
      'All staff report to your stations immediately',
      'alert',
      'high'
    );
    notificationService.sendSystemNotification(
      'Emergency Protocol Activated',
      'Emergency response protocol has been initiated. Check your assigned duties.',
      'alert'
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Bell className="h-8 w-8" />
          {t('notifications.title', 'Notifications & Alerts')}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={sendBroadcastNotification}>
            <Users className="h-4 w-4 mr-2" />
            Test Broadcast
          </Button>
          <Button variant="destructive" onClick={sendEmergencyAlert}>
            <AlertTriangle className="h-4 w-4 mr-2" />
            Emergency Alert
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Send Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>Send Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="sms">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="sms">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  SMS
                </TabsTrigger>
                <TabsTrigger value="email">
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </TabsTrigger>
              </TabsList>

              <TabsContent value="sms" className="space-y-4">
                <div>
                  <Label>Template</Label>
                  <Select onValueChange={loadTemplate}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom Message</SelectItem>
                      <SelectItem value="visitor_approval">Visitor Approval</SelectItem>
                      <SelectItem value="emergency">Emergency Alert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Recipient Phone</Label>
                  <Input
                    type="tel"
                    placeholder="+91XXXXXXXXXX"
                    value={smsRecipient}
                    onChange={(e) => setSmsRecipient(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea
                    placeholder="Enter your message"
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {smsMessage.length}/160 characters
                  </p>
                </div>
                <Button onClick={handleSendSMS} className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Send SMS
                </Button>
              </TabsContent>

              <TabsContent value="email" className="space-y-4">
                <div>
                  <Label>Template</Label>
                  <Select onValueChange={loadTemplate}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom Email</SelectItem>
                      <SelectItem value="visitor_email">Visitor Approval</SelectItem>
                      <SelectItem value="incident_email">Incident Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Recipient Email</Label>
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Subject</Label>
                  <Input
                    placeholder="Email subject"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea
                    placeholder="Enter your email body"
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    rows={6}
                  />
                </div>
                <Button onClick={handleSendEmail} className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Notification Center */}
        <NotificationCenter />
      </div>
    </div>
  );
};

export default Notifications;
