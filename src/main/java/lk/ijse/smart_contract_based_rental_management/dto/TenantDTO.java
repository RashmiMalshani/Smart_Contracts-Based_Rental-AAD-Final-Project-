package lk.ijse.smart_contract_based_rental_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TenantDTO {
    private Long id;
    private String fullName;
    private String nic;
    private String phone;
    private String email;
    private String permanentAddress;
    private String emergencyContact;
}
