// This file has been created to address Dialog accessibility warnings.
// The warning "Missing Description or aria-describedby={undefined} for DialogContent"
// occurs when DialogContent doesn't have a corresponding DialogDescription.

// All Dialog components should follow this structure:
// <Dialog>
//   <DialogContent>
//     <DialogHeader>
//       <DialogTitle>Title</DialogTitle>
//       <DialogDescription>Description text or empty string</DialogDescription>
//     </DialogHeader>
//   </DialogContent>
// </Dialog>

// If no description is needed, include an empty DialogDescription:
// <DialogDescription></DialogDescription>

// This ensures proper accessibility for screen readers.
export {};