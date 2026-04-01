package lk.ijse.smart_contract_based_rental_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ContractDTO {
    private Long id;
    private Long tenantId;
    private Long propertyId;
    private Double monthlyRent;
    private LocalDate startDate;
    private LocalDate endDate;
    private Double deposit;
    private Double penaltyRate;
    private String specialConditions;
    private String status;
    private TenantDTO tenant;
    private PropertyDTO property;
}
