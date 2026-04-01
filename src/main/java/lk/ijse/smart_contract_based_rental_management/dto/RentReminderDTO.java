package lk.ijse.smart_contract_based_rental_management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RentReminderDTO {
    private Long reminderId;
    private Long contractId;
    private String tenantName;
    private String tenantEmail;
    private String tenantPhone;
    private String propertyName;
    private String propertyAddress;
    private Double monthlyRent;
    private LocalDate dueDate;
    private int daysOverdue;
    private Double penaltyAmount;
    private boolean emailSent;
}
