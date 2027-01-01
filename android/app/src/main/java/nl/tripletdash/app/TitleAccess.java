package nl.tripletdash.app;

import android.service.notification.NotificationListenerService;

/**
 * Android ties “what is playing” to access to notifications. This service stays empty on purpose:
 * the app never looks at a notification, only at the title of the player.
 */
public class TitleAccess extends NotificationListenerService {}
