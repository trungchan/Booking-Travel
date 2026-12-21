package com.vti.specification;

import com.vti.entity.Departures_;
import com.vti.entity.Destinations_;
import com.vti.entity.Tours;
import com.vti.entity.Tours_;
import com.vti.exception.BadRequestException;
import com.vti.form.ToursFilterForm;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import javax.persistence.criteria.Predicate;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

/**
 * Điều kiện lọc tour. Mọi điều kiện kết hợp bằng AND;
 * riêng ô "search" tìm đồng thời trong tên tour OR điểm đi OR điểm đến.
 * (Bản cũ nối loại tour bằng OR nên lọc "Nước ngoài" + tìm "Đà" ra cả tour trong nước.)
 */
public final class ToursSpecification {

    private ToursSpecification() {
    }

    public static Specification<Tours> buildWhere(ToursFilterForm f) {
        return (root, query, cb) -> {
            List<Predicate> and = new ArrayList<>();
            if (f == null) {
                return cb.conjunction();
            }
            if (StringUtils.hasText(f.getSearch())) {
                String like = like(f.getSearch());
                and.add(cb.or(
                        cb.like(root.get(Tours_.tourName), like),
                        cb.like(root.get(Tours_.departures).get(Departures_.name), like),
                        cb.like(root.get(Tours_.destinations).get(Destinations_.name), like)));
            }
            if (StringUtils.hasText(f.getFindTour())) {
                and.add(cb.equal(root.get(Tours_.status), parseStatus(f.getFindTour())));
            }
            if (StringUtils.hasText(f.getDepartureName())) {
                and.add(cb.like(root.get(Tours_.departures).get(Departures_.name), like(f.getDepartureName())));
            }
            if (StringUtils.hasText(f.getSearchDestination())) {
                and.add(cb.like(root.get(Tours_.destinations).get(Destinations_.name), like(f.getSearchDestination())));
            }
            if (f.getArrivalFrom() != null) {
                and.add(cb.greaterThanOrEqualTo(root.get(Tours_.arrival), Timestamp.valueOf(f.getArrivalFrom().atStartOfDay())));
            }
            if (f.getLeavingTo() != null) {
                and.add(cb.lessThan(root.get(Tours_.leaving), Timestamp.valueOf(f.getLeavingTo().plusDays(1).atStartOfDay())));
            }
            if (f.getMinRatting() != null) and.add(cb.greaterThanOrEqualTo(root.get(Tours_.ratting), f.getMinRatting()));
            if (f.getMaxRatting() != null) and.add(cb.lessThanOrEqualTo(root.get(Tours_.ratting), f.getMaxRatting()));
            if (f.getMinDiscount() != null) and.add(cb.greaterThanOrEqualTo(root.get(Tours_.discount), f.getMinDiscount()));
            if (f.getMaxDiscount() != null) and.add(cb.lessThanOrEqualTo(root.get(Tours_.discount), f.getMaxDiscount()));
            if (f.getMinPrice() != null) and.add(cb.greaterThanOrEqualTo(root.get(Tours_.priceSale), f.getMinPrice()));
            if (f.getMaxPrice() != null) and.add(cb.lessThanOrEqualTo(root.get(Tours_.priceSale), f.getMaxPrice()));
            return cb.and(and.toArray(new Predicate[0]));
        };
    }

    private static String like(String s) {
        return "%" + s.trim() + "%";
    }

    private static Tours.Status parseStatus(String s) {
        try {
            return Tours.Status.valueOf(s.trim());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("findTour chỉ nhận Domestic hoặc Foreign");
        }
    }
}
