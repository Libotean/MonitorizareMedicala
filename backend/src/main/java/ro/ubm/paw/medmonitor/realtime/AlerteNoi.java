package ro.ubm.paw.medmonitor.realtime;

import ro.ubm.paw.medmonitor.dto.AlertaResponse;

import java.util.List;

// Construit in tranzactie, cu date gata incarcate: dupa commit nu mai avem sesiune Hibernate (open-in-view=false)
public record AlerteNoi(List<String> emailuriMedici, List<AlertaResponse> alerte) { }
