package com.college.placement.service;

import com.college.placement.exception.BadRequestException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CommunityConnectionDomainServiceTest {

    private final CommunityConnectionDomainService service =
        new CommunityConnectionDomainService();

    @Test
    void rejectsSelfConnection() {
        assertThrows(
            BadRequestException.class,
            () -> service.validateDistinctStudents(10L, 10L)
        );
    }

    @Test
    void canonicalizesConnectionPairInBothDirections() {
        assertArrayEquals(
            new long[]{10L, 25L},
            service.getCanonicalPair(25L, 10L)
        );
        assertArrayEquals(
            new long[]{10L, 25L},
            service.getCanonicalPair(10L, 25L)
        );
    }
}
