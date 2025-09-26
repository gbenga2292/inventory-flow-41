import { Activity } from "@/types/asset";

const ACTIVITIES_KEY = "inventory-activities";

export const logActivity = (activity: Omit<Activity, 'id' | 'timestamp'>): void => {
  const activities: Activity[] = JSON.parse(localStorage.getItem(ACTIVITIES_KEY) || '[]');
  const newActivity: Activity = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    ...activity
  };
  activities.unshift(newActivity); // Add to beginning for recent first
  // Limit to last 1000 activities to prevent storage bloat
  if (activities.length > 1000) {
    activities.length = 1000;
  }
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
};

export const getActivities = (): Activity[] => {
  return JSON.parse(localStorage.getItem(ACTIVITIES_KEY) || '[]');
};

export const clearActivities = (): void => {
  localStorage.removeItem(ACTIVITIES_KEY);
};

export const exportActivitiesToTxt = (): string => {
  const activities = getActivities();
  if (activities.length === 0) return "No activities logged.";
  
  let txt = "Inventory Activity Log\n";
  txt += "======================\n\n";
  
  activities.forEach(activity => {
    const date = activity.timestamp.toLocaleString();
    txt += `[${date}] User: ${activity.userName || activity.userId}\n`;
    txt += `Action: ${activity.action} on ${activity.entity}${activity.entityId ? ` (${activity.entityId})` : ''}\n`;
    txt += `Details: ${activity.details || 'N/A'}\n\n`;
  });
  
  return txt;
};
