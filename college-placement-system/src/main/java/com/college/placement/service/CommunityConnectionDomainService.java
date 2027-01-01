package com.college.placement.service;

import com.college.placement.exception.BadRequestException;
import org.springframework.stereotype.Service;

@Service
public class CommunityConnectionDomainService {

    public void validateDistinctStudents(Long senderStudentId, Long receiverStudentId) {
        if (senderStudentId == null || receiverStudentId == null) {
            throw new BadRequestException("A valid sender and receiver are required.");
        }
        if (senderStudentId.equals(receiverStudentId)) {
            throw new BadRequestException("A student cannot connect with themselves.");
        }
    }

    public long[] getCanonicalPair(Long firstStudentId, Long secondStudentId) {
        validateDistinctStudents(firstStudentId, secondStudentId);
        if (firstStudentId < secondStudentId) {
            return new long[]{firstStudentId, secondStudentId};
        }
        return new long[]{secondStudentId, firstStudentId};
    }
}
