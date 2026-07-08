package com.twinme.backend.goal.mapper;

import com.twinme.backend.goal.domain.Goal;
import com.twinme.backend.goal.domain.GoalMilestone;
import com.twinme.backend.goal.dto.GoalDto;
import com.twinme.backend.goal.dto.GoalMilestoneDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface GoalMapper {

    GoalMapper INSTANCE = Mappers.getMapper(GoalMapper.class);

    @Mapping(target = "status", expression = "java(goal.getStatus() != null ? goal.getStatus().name() : null)")
    GoalDto goalToGoalDto(Goal goal);

    @Mapping(target = "goalId", source = "goal.id")
    @Mapping(target = "isCompleted", source = "completed")
    GoalMilestoneDto milestoneToMilestoneDto(GoalMilestone milestone);
}
