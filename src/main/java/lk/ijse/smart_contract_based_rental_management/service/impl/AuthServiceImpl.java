package lk.ijse.smart_contract_based_rental_management.service.impl;

import lk.ijse.smart_contract_based_rental_management.dto.AuthDTO;
import lk.ijse.smart_contract_based_rental_management.dto.AuthResponseDTO;
import lk.ijse.smart_contract_based_rental_management.dto.RegisterDTO;
import lk.ijse.smart_contract_based_rental_management.dto.UserDTO;
import lk.ijse.smart_contract_based_rental_management.entity.User;
import lk.ijse.smart_contract_based_rental_management.exception.CustomException;

import lk.ijse.smart_contract_based_rental_management.repo.UserRepo;
import lk.ijse.smart_contract_based_rental_management.service.custom.AuthService;
import lk.ijse.smart_contract_based_rental_management.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Override
    public UserDTO register(RegisterDTO dto) {
        if(userRepo.findByUsername(dto.getUsername()).isPresent()) {
            throw new CustomException("Username already exists!");
        }
        if(userRepo.findByEmail(dto.getEmail()).isPresent()) {
            throw new CustomException("Email already exists!");
        }
        User user = new User(null, dto.getUsername(), passwordEncoder.encode(dto.getPassword()), dto.getEmail(), dto.getRole());
        user = userRepo.save(user);
        return new UserDTO(user.getId(), user.getUsername(), user.getEmail(), user.getRole());
    }

    @Override
    public AuthResponseDTO login(AuthDTO dto) {
        User user = userRepo.findByUsername(dto.getUsername())
                .orElseThrow(() -> new CustomException("Invalid credentials"));

        if(!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new CustomException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name());
        UserDTO userDTO = new UserDTO(user.getId(), user.getUsername(), user.getEmail(), user.getRole());

        return new AuthResponseDTO(token, userDTO);
    }
}
