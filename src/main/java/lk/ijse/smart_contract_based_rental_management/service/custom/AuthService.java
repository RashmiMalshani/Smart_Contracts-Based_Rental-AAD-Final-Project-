package lk.ijse.smart_contract_based_rental_management.service.custom;

import lk.ijse.smart_contract_based_rental_management.dto.AuthDTO;
import lk.ijse.smart_contract_based_rental_management.dto.AuthResponseDTO;
import lk.ijse.smart_contract_based_rental_management.dto.RegisterDTO;
import lk.ijse.smart_contract_based_rental_management.dto.UserDTO;

public interface AuthService {
    UserDTO register(RegisterDTO registerDTO);
    AuthResponseDTO login(AuthDTO authDTO);
}
