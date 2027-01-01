package com.college.placement.service;

import com.college.placement.entity.CommunityContentStatus;
import com.college.placement.entity.CommunityPost;
import com.college.placement.entity.CommunityVisibility;
import com.college.placement.entity.StudentProfile;
import com.college.placement.dto.request.CommunityCommentRequest;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.CommunityCommentRepository;
import com.college.placement.repository.CommunityPostLikeRepository;
import com.college.placement.repository.CommunityPostMediaRepository;
import com.college.placement.repository.CommunityPostRepository;
import com.college.placement.repository.NotificationRepository;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.repository.UserRepository;
import com.college.placement.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CommunityPostVisibilityTest {

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void hidesPrivatePostCommentsFromUnconnectedStudent() {
        CommunityPostRepository posts = mock(CommunityPostRepository.class);
        CommunityCommentRepository comments = mock(CommunityCommentRepository.class);
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        CommunityPostService service = createService(posts, comments, profiles, connections);
        StudentProfile viewer = StudentProfile.builder().id(20L).build();
        CommunityPost post = post(30L, CommunityVisibility.PRIVATE);
        authenticateStudent(200L);
        when(profiles.findByUserId(200L)).thenReturn(Optional.of(viewer));
        when(posts.findById(30L)).thenReturn(Optional.of(post));

        assertThrows(
            ResourceNotFoundException.class,
            () -> service.getComments(30L, PageRequest.of(0, 20))
        );
        verify(comments, never()).findByPostIdAndStatusOrderByCreatedAtAsc(
            any(), any(), any()
        );
    }

    @Test
    void allowsConnectionOnlyPostCommentsForAcceptedConnection() {
        CommunityPostRepository posts = mock(CommunityPostRepository.class);
        CommunityCommentRepository comments = mock(CommunityCommentRepository.class);
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        CommunityPostService service = createService(posts, comments, profiles, connections);
        StudentProfile viewer = StudentProfile.builder().id(20L).build();
        CommunityPost post = post(30L, CommunityVisibility.CONNECTIONS);
        authenticateStudent(200L);
        when(profiles.findByUserId(200L)).thenReturn(Optional.of(viewer));
        when(posts.findById(30L)).thenReturn(Optional.of(post));
        when(connections.existsConnectionBetween(20L, 30L)).thenReturn(true);
        when(comments.findByPostIdAndStatusOrderByCreatedAtAsc(
            eq(30L), eq(CommunityContentStatus.ACTIVE), any()
        )).thenReturn(new PageImpl<>(List.of()));

        assertTrue(service.getComments(30L, PageRequest.of(0, 20)).isEmpty());
        verify(comments).findByPostIdAndStatusOrderByCreatedAtAsc(
            eq(30L), eq(CommunityContentStatus.ACTIVE), any()
        );
    }

    @Test
    void blocksUnconnectedStudentFromLikingOrCommentingOnPrivatePost() {
        CommunityPostRepository posts = mock(CommunityPostRepository.class);
        CommunityPostLikeRepository likes = mock(CommunityPostLikeRepository.class);
        CommunityCommentRepository comments = mock(CommunityCommentRepository.class);
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        CommunityPostService service = createService(posts, likes, comments, profiles, connections);
        StudentProfile viewer = StudentProfile.builder().id(20L).build();
        CommunityPost post = post(30L, CommunityVisibility.PRIVATE);
        authenticateStudent(200L);
        when(profiles.findByUserId(200L)).thenReturn(Optional.of(viewer));
        when(posts.findById(30L)).thenReturn(Optional.of(post));

        assertThrows(ResourceNotFoundException.class, () -> service.likePost(30L));
        assertThrows(
            ResourceNotFoundException.class,
            () -> service.addComment(
                30L,
                CommunityCommentRequest.builder().content("A hidden post comment").build()
            )
        );
        verify(likes, never()).existsByPostIdAndStudentId(30L, 20L);
        verify(comments, never()).save(any());
    }

    private CommunityPostService createService(
        CommunityPostRepository posts,
        CommunityCommentRepository comments,
        StudentProfileRepository profiles,
        StudentConnectionRepository connections
    ) {
        return createService(
            posts,
            mock(CommunityPostLikeRepository.class),
            comments,
            profiles,
            connections
        );
    }

    private CommunityPostService createService(
        CommunityPostRepository posts,
        CommunityPostLikeRepository likes,
        CommunityCommentRepository comments,
        StudentProfileRepository profiles,
        StudentConnectionRepository connections
    ) {
        return new CommunityPostService(
            posts,
            likes,
            comments,
            mock(CommunityPostMediaRepository.class),
            profiles,
            connections,
            mock(CommunityOwnershipGuard.class),
            mock(CommunityMediaService.class),
            new NotificationService(mock(NotificationRepository.class), mock(UserRepository.class))
        );
    }

    private CommunityPost post(Long authorId, CommunityVisibility visibility) {
        return CommunityPost.builder()
            .id(30L)
            .author(StudentProfile.builder().id(authorId).build())
            .visibility(visibility)
            .status(CommunityContentStatus.ACTIVE)
            .build();
    }

    private void authenticateStudent(Long userId) {
        UserPrincipal principal = new UserPrincipal(
            userId,
            "student@example.com",
            "password",
            List.of(new SimpleGrantedAuthority("ROLE_STUDENT")),
            true
        );
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }
}
