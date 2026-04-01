package lk.ijse.smart_contract_based_rental_management.dto;

import lk.ijse.smart_contract_based_rental_management.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegisterDTO {
    private String username;
    private String password;
    private String email;
    private Role role;
}
