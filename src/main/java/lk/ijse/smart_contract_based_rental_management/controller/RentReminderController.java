package lk.ijse.smart_contract_based_rental_management.controller;

import lk.ijse.smart_contract_based_rental_management.dto.RentReminderDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.RentReminderService;
import lk.ijse.smart_contract_based_rental_management.util.APIResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rent-reminders")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RentReminderController {

    private final RentReminderService rentReminderService;

    
    @PostMapping("/check")
    public ResponseEntity<APIResponse<List<RentReminderDTO>>> checkOverdueRents() {
        List<RentReminderDTO> reminders = rentReminderService.checkAndCreateOverdueReminders();
        return ResponseEntity.ok(new APIResponse<>("SUCCESS",
                reminders.size() + " overdue reminders found", reminders));
    }

    
    @GetMapping("/pending")
    public ResponseEntity<APIResponse<List<RentReminderDTO>>> getPendingReminders() {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS",
                "Pending reminders retrieved", rentReminderService.getPendingReminders()));
    }

    
    @GetMapping
    public ResponseEntity<APIResponse<List<RentReminderDTO>>> getAllReminders() {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS",
                "All reminders retrieved", rentReminderService.getAllReminders()));
    }

    
    @PatchMapping("/{id}/sent")
    public ResponseEntity<APIResponse<RentReminderDTO>> markAsSent(@PathVariable Long id) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS",
                "Reminder marked as sent", rentReminderService.markAsSent(id)));
    }
}
