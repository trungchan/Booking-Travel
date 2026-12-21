package com.vti.service;

import com.vti.entity.Tours;
import com.vti.exception.BadRequestException;
import com.vti.exception.NotFoundException;
import com.vti.form.ToursFilterForm;
import com.vti.form.ToursFormForCreateOrUpdating;
import com.vti.repository.IBookingsRepository;
import com.vti.repository.IDeparturesRepository;
import com.vti.repository.IDestinationsRepository;
import com.vti.repository.IToursRepository;
import com.vti.specification.ToursSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ToursService implements IToursService {

    private final IToursRepository repository;
    private final IBookingsRepository bookingsRepository;
    private final IDeparturesRepository departuresRepository;
    private final IDestinationsRepository destinationsRepository;

    public ToursService(IToursRepository repository, IBookingsRepository bookingsRepository,
                        IDeparturesRepository departuresRepository, IDestinationsRepository destinationsRepository) {
        this.repository = repository;
        this.bookingsRepository = bookingsRepository;
        this.departuresRepository = departuresRepository;
        this.destinationsRepository = destinationsRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Tours> getAllTours(Pageable pageable, ToursFilterForm form) {
        return repository.findAll(ToursSpecification.buildWhere(form), pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Tours getTourById(int id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Không tìm thấy tour #" + id));
    }

    @Override
    public Tours createOrUpdateTour(ToursFormForCreateOrUpdating form) {
        if (form.getId() > 0 && !repository.existsById(form.getId())) {
            throw new NotFoundException("Không tìm thấy tour #" + form.getId());
        }
        if (!departuresRepository.existsById(form.getDeparturesId())) {
            throw new BadRequestException("Điểm đi không tồn tại");
        }
        if (!destinationsRepository.existsById(form.getDestinationsId())) {
            throw new BadRequestException("Điểm đến không tồn tại");
        }
        if (form.getLeaving().before(form.getArrival())) {
            throw new BadRequestException("Ngày về phải sau ngày đi");
        }
        return repository.save(form.toTours());
    }

    /** Xoá tour kèm toàn bộ booking của tour đó (giữ nguyên hành vi cũ). */
    @Override
    public void deleteTour(int id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Không tìm thấy tour #" + id);
        }
        bookingsRepository.deleteByToursId(id);
        repository.deleteById(id);
    }

    @Override
    public int deleteManyTour(List<Integer> idDeleteList) {
        return repository.deleteManyTours(idDeleteList);
    }
}
