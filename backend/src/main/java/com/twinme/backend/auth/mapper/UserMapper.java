package com.twinme.backend.auth.mapper;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.auth.dto.UserProfileDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface UserMapper {

    UserMapper INSTANCE = Mappers.getMapper(UserMapper.class);

    @Mapping(target = "isEmailVerified", source = "enabled")
    @Mapping(target = "role", expression = "java(user.getRole().name())")
    UserProfileDto userToUserProfileDto(User user);
}
