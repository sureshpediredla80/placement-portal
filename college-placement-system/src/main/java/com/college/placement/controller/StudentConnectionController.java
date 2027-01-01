package com.college.placement.controller;

import com.college.placement.dto.response.ConnectionRequestResponse;
import com.college.placement.dto.response.ConnectionResponse;
import com.college.placement.service.StudentConnectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/community/connections")
@RequiredArgsConstructor
public class StudentConnectionController {
    private final StudentConnectionService connectionService;

    @PostMapping("/requests/{receiverStudentId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ConnectionRequestResponse> sendRequest(@PathVariable Long receiverStudentId) {
        return ResponseEntity.status(201).body(connectionService.sendRequest(receiverStudentId));
    }

    @GetMapping("/requests/incoming")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Page<ConnectionRequestResponse>> incoming(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(connectionService.incoming(
            PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "createdAt"))
        ));
    }

    @GetMapping("/requests/outgoing")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Page<ConnectionRequestResponse>> outgoing(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(connectionService.outgoing(
            PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "createdAt"))
        ));
    }

    @PutMapping("/requests/{requestId}/accept")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ConnectionRequestResponse> accept(@PathVariable Long requestId) {
        return ResponseEntity.ok(connectionService.acceptRequest(requestId));
    }

    @PutMapping("/requests/{requestId}/reject")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ConnectionRequestResponse> reject(@PathVariable Long requestId) {
        return ResponseEntity.ok(connectionService.rejectRequest(requestId));
    }

    @DeleteMapping("/requests/{requestId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> cancel(@PathVariable Long requestId) {
        connectionService.cancelRequest(requestId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Page<ConnectionResponse>> connections(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(connectionService.connections(
            PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "connectedAt"))
        ));
    }

    @GetMapping("/status/{studentId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<com.college.placement.dto.response.ConnectionStatusResponse> status(
        @PathVariable Long studentId
    ) {
        return ResponseEntity.ok(connectionService.getStatus(studentId));
    }

    @DeleteMapping("/{connectionId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> remove(@PathVariable Long connectionId) {
        connectionService.removeConnection(connectionId);
        return ResponseEntity.noContent().build();
    }
}
