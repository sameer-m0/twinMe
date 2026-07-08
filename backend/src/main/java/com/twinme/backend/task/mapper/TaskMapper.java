package com.twinme.backend.task.mapper;

import com.twinme.backend.task.domain.Task;
import com.twinme.backend.task.dto.TaskDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface TaskMapper {

    TaskMapper INSTANCE = Mappers.getMapper(TaskMapper.class);

    @Mapping(target = "parentTaskId", source = "parentTask.id")
    @Mapping(target = "priority", expression = "java(task.getPriority() != null ? task.getPriority().name() : null)")
    @Mapping(target = "status", expression = "java(task.getStatus() != null ? task.getStatus().name() : null)")
    @Mapping(target = "isRecurring", source = "recurring")
    TaskDto taskToTaskDto(Task task);
}
