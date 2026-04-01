package lk.ijse.smart_contract_based_rental_management.service.impl;

import lk.ijse.smart_contract_based_rental_management.dto.PropertyDTO;
import lk.ijse.smart_contract_based_rental_management.entity.Property;
import lk.ijse.smart_contract_based_rental_management.exception.CustomException;
import lk.ijse.smart_contract_based_rental_management.repo.PropertyRepo;
import lk.ijse.smart_contract_based_rental_management.service.custom.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PropertyServiceImpl implements PropertyService {

    private final PropertyRepo propertyRepo;

    @Override
    public PropertyDTO saveProperty(PropertyDTO dto) {
        Property property = new Property(null, dto.getUnitName(), dto.getFloor(), dto.getType(), dto.getMonthlyRent(), dto.getAddress(), dto.getStatus());
        property = propertyRepo.save(property);
        return mapToDTO(property);
    }

    @Override
    public PropertyDTO updateProperty(Long id, PropertyDTO dto) {
        Property property = propertyRepo.findById(id).orElseThrow(() -> new CustomException("Property not found"));
        property.setUnitName(dto.getUnitName());
        property.setFloor(dto.getFloor());
        property.setType(dto.getType());
        property.setMonthlyRent(dto.getMonthlyRent());
        property.setAddress(dto.getAddress());
        property.setStatus(dto.getStatus());
        return mapToDTO(propertyRepo.save(property));
    }

    @Override
    public void deleteProperty(Long id) {
        if(!propertyRepo.existsById(id)) throw new CustomException("Property not found");
        propertyRepo.deleteById(id);
    }

    @Override
    public PropertyDTO getPropertyById(Long id) {
        return propertyRepo.findById(id).map(this::mapToDTO).orElseThrow(() -> new CustomException("Property not found"));
    }

    @Override
    public List<PropertyDTO> getAllProperties() {
        return propertyRepo.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private PropertyDTO mapToDTO(Property p) {
        return new PropertyDTO(p.getId(), p.getUnitName(), p.getFloor(), p.getType(), p.getMonthlyRent(), p.getAddress(), p.getStatus());
    }
}
