package lk.ijse.smart_contract_based_rental_management.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "rent_reminders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RentReminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contract_id", nullable = false)
    private Contract contract;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "days_overdue", nullable = false)
    private int daysOverdue;

    @Column(name = "email_sent", nullable = false)
    private boolean emailSent;

    @Column(name = "sent_at")
    private LocalDateTime sentAt;

    @Column(nullable = false)
    private String status; // PENDING, SENT, FAILED
}
