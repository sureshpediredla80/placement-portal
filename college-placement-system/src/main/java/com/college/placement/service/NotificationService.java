package com.college.placement.service;

import com.college.placement.dto.response.NotificationResponse;
import com.college.placement.entity.Notification;
import com.college.placement.entity.NotificationType;
import com.college.placement.entity.User;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.exception.UnauthorizedException;
import com.college.placement.repository.NotificationRepository;
import com.college.placement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import com.college.placement.security.UserPrincipal;








@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    /**
     * Create notification
     */
    public Notification createNotification(
            String title,
            String message,
            NotificationType type,
            Long referenceId,
            User recipient) {

        Notification notification = Notification.builder()
                .title(title)
                .message(message)
                .type(type)
                .referenceId(referenceId)
                .recipient(recipient)
                .isRead(false)
                .active(true)
                .build();
        return notificationRepository.save(notification);
    }

    /**
     * Get all notifications for a user
     */
    @Transactional(readOnly = true)
    public Page<NotificationResponse> getNotifications(
            Pageable pageable) {

        Long userId = getCurrentUserId();

        return notificationRepository
                .findNotificationsForUser(userId, pageable)
                .map(this::mapToResponse);
    }

    /**
     * Get unread notifications
     */
    @Transactional(readOnly = true)
    public Page<NotificationResponse> getUnreadNotifications(
            Long userId,
            Pageable pageable) {

        return notificationRepository
                .findUnreadNotificationsForUser(userId, pageable)
                .map(this::mapToResponse);
    }

    /**
     * Mark notification as read
     */
    public void markAsRead(Long notificationId) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new UnauthorizedException("Authentication required.");
        }
        Notification notification = notificationRepository
                .findById(notificationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Notification not found with id: "
                                        + notificationId));
        if (notification.getRecipient() != null) {
            if (!notification.getRecipient().getId().equals(principal.getId())) {
                throw new UnauthorizedException("You cannot update another user's notification.");
            }
            notification.setIsRead(true);
        } else {
            notification.getReadByUsers().add(
                userRepository.getReferenceById(principal.getId())
            );
        }

        notificationRepository.save(notification);
    }

    /**
     * Get unread count
     */
    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {

        return notificationRepository
                .countByRecipientIdAndIsReadFalseAndActiveTrue(userId);
    }

    /**
     * Entity -> DTO mapping
     */
    private NotificationResponse mapToResponse(
            Notification notification) {

        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .referenceId(notification.getReferenceId())
                .recipientId(
                        notification.getRecipient() != null
                                ? notification.getRecipient().getId()
                                : null
                )
                .isRead(notification.getIsRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
    private Long getCurrentUserId() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        UserPrincipal userPrincipal =
                (UserPrincipal) authentication.getPrincipal();

        return userPrincipal.getId();
    }




}