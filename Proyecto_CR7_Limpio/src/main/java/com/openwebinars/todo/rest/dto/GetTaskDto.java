package com.openwebinars.todo.rest.dto;

import com.openwebinars.todo.rest.model.Priority;
import com.openwebinars.todo.rest.model.Task;
import com.openwebinars.todo.rest.model.TaskStatus;
import com.openwebinars.todo.rest.users.NewUserResponse;

import java.time.LocalDateTime;

public record GetTaskDto(
        Long id,
        String title,
        String description,
        boolean completed,
        LocalDateTime createdAt,
        LocalDateTime deadline,
        Priority priority,
        TaskStatus status,
        NewUserResponse author
) {

    public static GetTaskDto of(Task t) {
        return new GetTaskDto(
                t.getId(),
                t.getTitle(),
                t.getDescription(),
                t.isCompleted(),
                t.getCreatedAt(),
                t.getDeadline(),
                t.getPriority(),
                t.getStatus(),
                NewUserResponse.of(t.getAuthor())
        );
    }
}