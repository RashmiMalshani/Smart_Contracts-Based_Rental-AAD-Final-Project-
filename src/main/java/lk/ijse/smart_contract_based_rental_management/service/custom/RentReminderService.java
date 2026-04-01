package lk.ijse.smart_contract_based_rental_management.service.custom;

import lk.ijse.smart_contract_based_rental_management.dto.RentReminderDTO;

import java.util.List;

public interface RentReminderService {

    
    List<RentReminderDTO> checkAndCreateOverdueReminders();

    
    List<RentReminderDTO> getPendingReminders();

    
    List<RentReminderDTO> getAllReminders();

    
    RentReminderDTO markAsSent(Long reminderId);
}
