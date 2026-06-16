package com.openwebinars.todo.rest.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.openwebinars.todo.rest.model.Priority;
import com.openwebinars.todo.rest.model.TaskStatus;

import java.time.LocalDateTime;

public record EditTaskDto(
        String title,
        String description,
        boolean completed,

        LocalDateTime deadline,

        Priority priority,
        TaskStatus status
) {
}