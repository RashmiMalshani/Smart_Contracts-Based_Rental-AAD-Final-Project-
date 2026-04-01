package lk.ijse.smart_contract_based_rental_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PropertyDTO {
    private Long id;
    private String unitName;
    private String floor;
    private String type;
    private Double monthlyRent;
    private String address;
    private String status;
}
