package lk.ijse.smart_contract_based_rental_management.service.impl;

import lk.ijse.smart_contract_based_rental_management.dto.UserDTO;
import lk.ijse.smart_contract_based_rental_management.entity.User;
import lk.ijse.smart_contract_based_rental_management.exception.CustomException;
import lk.ijse.smart_contract_based_rental_management.repo.UserRepo;
import lk.ijse.smart_contract_based_rental_management.service.custom.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional

public class UserServiceImpl implements UserService {

    private final UserRepo userRepo;

    @Override
    public UserDTO saveUser(UserDTO dto) {
        if(userRepo.findByUsername(dto.getUsername()).isPresent()) {
            throw new CustomException("Username already exists!");
        }
        if(userRepo.findByEmail(dto.getEmail()).isPresent()) {
            throw new CustomException("Email already exists!");
        }
        User user = new User(null, dto.getUsername(), "defaultPassword", dto.getEmail(), dto.getRole());
        user = userRepo.save(user);
        return mapToDTO(user);
    }

    @Override
    public UserDTO updateUser(Long id, UserDTO dto) {
        User user = userRepo.findById(id).orElseThrow(() -> new CustomException("User not found"));
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setRole(dto.getRole());
        return mapToDTO(userRepo.save(user));
    }

    @Override
    public void deleteUser(Long id) {
        if(!userRepo.existsById(id)) throw new CustomException("User not found");
        userRepo.deleteById(id);
    }

    @Override
    public UserDTO getUserById(Long id) {
        return userRepo.findById(id).map(this::mapToDTO).orElseThrow(() -> new CustomException("User not found"));
    }

    @Override
    public List<UserDTO> getAllUsers() {
        return userRepo.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private UserDTO mapToDTO(User u) {
        return new UserDTO(u.getId(), u.getUsername(), u.getEmail(), u.getRole());
    }
}
