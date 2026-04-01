package lk.ijse.smart_contract_based_rental_management.component;

import lk.ijse.smart_contract_based_rental_management.dto.RentReminderDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.RentReminderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;


@Component
@RequiredArgsConstructor
@Slf4j
public class RentReminderScheduler {

    private final RentReminderService rentReminderService;


    @Scheduled(cron = "0 * * * * *")
    public void checkOverdueRents() {



        try {
            List<RentReminderDTO> reminders = rentReminderService.checkAndCreateOverdueReminders();

            for (RentReminderDTO r : reminders) {
            }
        } catch (Exception e) {
        }


    }
}
