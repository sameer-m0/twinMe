package com.twinme.backend.goal.repository;

import com.twinme.backend.goal.domain.GoalMilestone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface GoalMilestoneRepository extends JpaRepository<GoalMilestone, UUID> {
}
