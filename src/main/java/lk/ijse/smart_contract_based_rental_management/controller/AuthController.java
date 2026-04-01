package lk.ijse.smart_contract_based_rental_management.controller;

import lk.ijse.smart_contract_based_rental_management.dto.AuthDTO;
import lk.ijse.smart_contract_based_rental_management.dto.AuthResponseDTO;
import lk.ijse.smart_contract_based_rental_management.dto.RegisterDTO;
import lk.ijse.smart_contract_based_rental_management.dto.UserDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.AuthService;
import lk.ijse.smart_contract_based_rental_management.util.APIResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<APIResponse<UserDTO>> register(@RequestBody RegisterDTO dto) {
        UserDTO user = authService.register(dto);
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "User registered successfully", user));
    }

    @PostMapping("/login")
    public ResponseEntity<APIResponse<AuthResponseDTO>> login(@RequestBody AuthDTO dto) {
        AuthResponseDTO response = authService.login(dto);
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Login successful", response));
    }
}
