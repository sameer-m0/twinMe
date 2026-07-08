package com.twinme.backend.task.repository;

import com.twinme.backend.task.domain.Task;
import com.twinme.backend.task.domain.TaskPriority;
import com.twinme.backend.task.domain.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TaskRepository extends JpaRepository<Task, UUID> {

    @Query("SELECT t FROM Task t WHERE t.user.id = :userId " +
           "AND (:status IS NULL OR t.status = :status) " +
           "AND (:priority IS NULL OR t.priority = :priority) " +
           "AND (:category IS NULL OR LOWER(t.category) = LOWER(:category))")
    List<Task> findFilteredTasks(
            @Param("userId") UUID userId,
            @Param("status") TaskStatus status,
            @Param("priority") TaskPriority priority,
            @Param("category") String category
    );

    List<Task> findByUserId(UUID userId);
}
