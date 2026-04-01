package lk.ijse.smart_contract_based_rental_management.service.impl;

import lk.ijse.smart_contract_based_rental_management.dto.PaymentDTO;
import lk.ijse.smart_contract_based_rental_management.dto.PropertyDTO;
import lk.ijse.smart_contract_based_rental_management.dto.TenantDTO;
import lk.ijse.smart_contract_based_rental_management.entity.Payment;
import lk.ijse.smart_contract_based_rental_management.entity.Property;
import lk.ijse.smart_contract_based_rental_management.entity.Tenant;
import lk.ijse.smart_contract_based_rental_management.exception.CustomException;
import lk.ijse.smart_contract_based_rental_management.repo.PaymentRepo;
import lk.ijse.smart_contract_based_rental_management.repo.PropertyRepo;
import lk.ijse.smart_contract_based_rental_management.repo.TenantRepo;
import lk.ijse.smart_contract_based_rental_management.service.custom.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepo paymentRepo;
    private final TenantRepo tenantRepo;
    private final PropertyRepo propertyRepo;

    @Override
    public PaymentDTO savePayment(PaymentDTO dto) {
        Tenant tenant = tenantRepo.findById(dto.getTenantId()).orElseThrow(() -> new CustomException("Tenant not found"));
        Property property = propertyRepo.findById(dto.getPropertyId()).orElseThrow(() -> new CustomException("Property not found"));

        Payment payment = new Payment(null, generateReceiptNo(), tenant, property, dto.getRentAmount(), dto.getPenalty(), dto.getTotalPaid(), dto.getDate(), dto.getStatus(), dto.getPaymentMethod(), dto.getReference());
        payment = paymentRepo.save(payment);
        return mapToDTO(payment);
    }

    @Override
    public PaymentDTO updatePayment(Long id, PaymentDTO dto) {
        Payment payment = paymentRepo.findById(id).orElseThrow(() -> new CustomException("Payment not found"));
        Tenant tenant = tenantRepo.findById(dto.getTenantId()).orElseThrow(() -> new CustomException("Tenant not found"));
        Property property = propertyRepo.findById(dto.getPropertyId()).orElseThrow(() -> new CustomException("Property not found"));

        payment.setReceiptNo(dto.getReceiptNo());
        payment.setTenant(tenant);
        payment.setProperty(property);
        payment.setRentAmount(dto.getRentAmount());
        payment.setPenalty(dto.getPenalty());
        payment.setTotalPaid(dto.getTotalPaid());
        payment.setDate(dto.getDate());
        payment.setStatus(dto.getStatus());
        payment.setPaymentMethod(dto.getPaymentMethod());
        payment.setReference(dto.getReference());

        return mapToDTO(paymentRepo.save(payment));
    }

    @Override
    public void deletePayment(Long id) {
        if(!paymentRepo.existsById(id)) throw new CustomException("Payment not found");
        paymentRepo.deleteById(id);
    }

    @Override
    public PaymentDTO getPaymentById(Long id) {
        return paymentRepo.findById(id).map(this::mapToDTO).orElseThrow(() -> new CustomException("Payment not found"));
    }

    @Override
    public List<PaymentDTO> getAllPayments() {
        return paymentRepo.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private PaymentDTO mapToDTO(Payment p) {
        TenantDTO tenantDTO = new TenantDTO(p.getTenant().getId(), p.getTenant().getFullName(), p.getTenant().getNic(), p.getTenant().getPhone(), p.getTenant().getEmail(), p.getTenant().getPermanentAddress(), p.getTenant().getEmergencyContact());
        PropertyDTO propertyDTO = new PropertyDTO(p.getProperty().getId(), p.getProperty().getUnitName(), p.getProperty().getFloor(), p.getProperty().getType(), p.getProperty().getMonthlyRent(), p.getProperty().getAddress(), p.getProperty().getStatus());

        return new PaymentDTO(p.getId(), p.getReceiptNo(), p.getTenant().getId(), p.getProperty().getId(), p.getRentAmount(), p.getPenalty(), p.getTotalPaid(), p.getDate(), p.getStatus(), p.getPaymentMethod(), p.getReference(), tenantDTO, propertyDTO);
    }
    @Override
    public String generateReceiptNo() {
        return "RCPT-" + (paymentRepo.count() + 1);
    }

}
