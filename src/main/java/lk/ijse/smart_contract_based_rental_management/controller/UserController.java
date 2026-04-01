package lk.ijse.smart_contract_based_rental_management.controller;

import lk.ijse.smart_contract_based_rental_management.dto.UserDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.UserService;
import lk.ijse.smart_contract_based_rental_management.util.APIResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;

    @PostMapping
    public ResponseEntity<APIResponse<UserDTO>> saveUser(@RequestBody UserDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "User saved successfully", userService.saveUser(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<APIResponse<UserDTO>> updateUser(@PathVariable Long id, @RequestBody UserDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "User updated", userService.updateUser(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<APIResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "User deleted", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<APIResponse<UserDTO>> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "User retrieved", userService.getUserById(id)));
    }

    @GetMapping
    public ResponseEntity<APIResponse<List<UserDTO>>> getAllUsers() {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "All users retrieved", userService.getAllUsers()));
    }
}
