package lk.ijse.smart_contract_based_rental_management.service.impl;

import lk.ijse.smart_contract_based_rental_management.dto.RentReminderDTO;
import lk.ijse.smart_contract_based_rental_management.entity.Contract;
import lk.ijse.smart_contract_based_rental_management.entity.Payment;
import lk.ijse.smart_contract_based_rental_management.entity.RentReminder;
import lk.ijse.smart_contract_based_rental_management.exception.CustomException;
import lk.ijse.smart_contract_based_rental_management.repo.ContractRepo;
import lk.ijse.smart_contract_based_rental_management.repo.PaymentRepo;
import lk.ijse.smart_contract_based_rental_management.repo.RentReminderRepo;
import lk.ijse.smart_contract_based_rental_management.service.custom.RentReminderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class RentReminderServiceImpl implements RentReminderService {

    private final ContractRepo contractRepo;
    private final PaymentRepo paymentRepo;
    private final RentReminderRepo rentReminderRepo;

    @Override
    public List<RentReminderDTO> checkAndCreateOverdueReminders() {
        LocalDate today = LocalDate.now();
        List<Contract> activeContracts = contractRepo.findActiveContracts(today);
        List<RentReminderDTO> newReminders = new ArrayList<>();


        for (Contract contract : activeContracts) {
            int dueDayOfMonth = contract.getStartDate().getDayOfMonth();
            LocalDate dueDate;

            try {
                dueDate = LocalDate.of(today.getYear(), today.getMonth(), dueDayOfMonth);
            } catch (Exception e) {
                dueDate = today.withDayOfMonth(today.lengthOfMonth());
            }

            if (dueDate.isAfter(today)) {
                dueDate = dueDate.minusMonths(1);
                try {
                    dueDate = LocalDate.of(dueDate.getYear(), dueDate.getMonth(), dueDayOfMonth);
                } catch (Exception e) {
                    dueDate = dueDate.withDayOfMonth(dueDate.lengthOfMonth());
                }
            }

            long daysOverdue = ChronoUnit.DAYS.between(dueDate, today);
            if (daysOverdue < 1) {
                continue;
            }

            LocalDate periodStart = dueDate.withDayOfMonth(1);
            LocalDate periodEnd = dueDate.withDayOfMonth(dueDate.lengthOfMonth());
            List<Payment> payments = paymentRepo.findPaidPaymentsForPeriod(
                    contract.getTenant().getId(),
                    contract.getProperty().getId(),
                    periodStart,
                    periodEnd
            );

            if (!payments.isEmpty()) {
                continue;
            }

            Optional<RentReminder> existing = rentReminderRepo.findByContractIdAndDueDate(contract.getId(), dueDate);
            if (existing.isPresent()) {
                RentReminder r = existing.get();
                r.setDaysOverdue((int) daysOverdue);
                rentReminderRepo.save(r);
                continue;
            }

            RentReminder reminder = new RentReminder();
            reminder.setContract(contract);
            reminder.setDueDate(dueDate);
            reminder.setDaysOverdue((int) daysOverdue);
            reminder.setEmailSent(false);
            reminder.setStatus("PENDING");

            reminder = rentReminderRepo.save(reminder);
            newReminders.add(mapToDTO(reminder));

        }

        return newReminders;
    }

    @Override
    public List<RentReminderDTO> getPendingReminders() {
        return rentReminderRepo.findAllPending().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<RentReminderDTO> getAllReminders() {
        return rentReminderRepo.findAllWithDetails().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public RentReminderDTO markAsSent(Long reminderId) {
        RentReminder reminder = rentReminderRepo.findById(reminderId)
                .orElseThrow(() -> new CustomException("Reminder not found"));
        reminder.setEmailSent(true);
        reminder.setSentAt(LocalDateTime.now());
        reminder.setStatus("SENT");
        return mapToDTO(rentReminderRepo.save(reminder));
    }

    private RentReminderDTO mapToDTO(RentReminder r) {
        Contract c = r.getContract();
        double penaltyRate = c.getPenaltyRate() != null ? c.getPenaltyRate() : 0.0;
        double penaltyAmount = c.getMonthlyRent() * (penaltyRate / 100) * r.getDaysOverdue();

        return new RentReminderDTO(
                r.getId(),
                c.getId(),
                c.getTenant().getFullName(),
                c.getTenant().getEmail(),
                c.getTenant().getPhone(),
                c.getProperty().getUnitName(),
                c.getProperty().getAddress(),
                c.getMonthlyRent(),
                r.getDueDate(),
                r.getDaysOverdue(),
                penaltyAmount,
                r.isEmailSent()
        );
    }
}
