package com.college.placement.service;

import com.college.placement.entity.*;
import com.college.placement.exception.UnauthorizedException;
import org.springframework.stereotype.Component;

@Component
public class CommunityOwnershipGuard {

    public void requirePostOwner(CommunityPost post, Long studentProfileId) {
        if (post.getAuthor() == null || !post.getAuthor().getId().equals(studentProfileId)) {
            throw new UnauthorizedException("You are not allowed to modify this post.");
        }
    }

    public void requireCommentOwner(CommunityComment comment, Long studentProfileId) {
        if (comment.getAuthor() == null || !comment.getAuthor().getId().equals(studentProfileId)) {
            throw new UnauthorizedException("You are not allowed to modify this comment.");
        }
    }

    public void requireAchievementOwner(StudentAchievement achievement, Long studentProfileId) {
        if (achievement.getStudent() == null || !achievement.getStudent().getId().equals(studentProfileId)) {
            throw new UnauthorizedException("You are not allowed to modify this achievement.");
        }
    }
}
