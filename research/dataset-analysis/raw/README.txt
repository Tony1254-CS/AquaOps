Monthly process and effluent data from three textile wastewater treatment plants in Bangladesh (CAS, biological and MBR-RO), 2022 to 2025

DESCRIPTION
This dataset holds 144 monthly records (48 months, January 2022 to December 2025, for each of three treatment trains) from full-scale textile wastewater treatment plants in the Dhaka and Gazipur districts of Bangladesh. The trains are conventional activated sludge (CAS), an improved biological train (Biological) and a membrane bioreactor followed by reverse osmosis (MBR-RO). Each plant serves a single knit-composite textile mill. Plant names and locations are withheld.

FILES
ETP_monthly_dataset_2022_2025.csv   One row per plant and month, 144 rows, 24 columns.
Data_dictionary.csv                 Name, description and unit of every column.
README.txt                          This file.

VARIABLES
Aeration-tank variables: mixed liquor temperature, pH, dissolved oxygen, MLSS, SVI and TDS.
Plant records: monthly inflow, influent temperature, COD, BOD, TDS and pH, effluent COD, BOD, TSS, TDS and colour, and whole-plant electricity use.
Flag: eid_closure_month, equal to 1 for the nine calendar months that contain official Eid mill-closure days.

HOW THE DATA WERE COLLECTED
Mixed liquor temperature, pH and dissolved oxygen were read daily in situ by plant operators with a probe placed in the middle of the aeration basin (at 3 m depth in the Biological train). The monthly value is the mean of all readings in the month, and days without a reading were left blank. Probes were calibrated monthly in the Biological and CAS plants. MLSS and SVI (30-minute settling) were measured weekly by the laboratory technician or plant officer, and the monthly value is the mean of the weekly results. Aeration-tank TDS was recorded monthly at the same point in the basin. Influent and effluent values are monthly means of plant laboratory results. Inflow comes from plant flow records. Electricity use is the reading of the whole-plant meter and does not cover aeration alone.

NOTES
1. Aeration-tank TDS (basin_tds_mg_l) follows mixed liquor temperature almost exactly (r = 0.997 to 0.999) and differs from the influent and effluent TDS of the same plants (basin means 2,331, 3,582 and 1,777 mg/L in the Biological, CAS and MBR-RO plants, against effluent means of 1,666, 1,772 and 1,578 mg/L).
2. The Biological temperature, pH and dissolved oxygen meter was replaced on 11 June 2024. No instrument was replaced in the other two plants.
3. Eid closures: Eid-ul-Fitr 2 to 4 May 2022, 20 to 23 April 2023, 10 to 12 April 2024 and 29 March to 5 April 2025; Eid-ul-Adha 10 to 12 July 2022, 28 to 30 June 2023, 16 to 18 June 2024 and 5 to 11 June 2025.
4. In the winter months, influent temperature is well above basin temperature. The influent measurement point within the plant is not specified in the records.
5. Some entries in the Biological register had been corrected or repeated by the operators, and the monthly values use the retained readings.
6. The effluent TDS of the MBR-RO plant is close to its influent TDS and does not describe RO permeate.
7. Each treatment configuration is represented by one plant, so plant and technology cannot be separated, and monthly values from one plant are not independent replicates.

RELATED ARTICLE
Hossain, K. M. I. and Rahman, S. H. Seasonal covariation of mixed liquor temperature with process stress indicators in three full-scale textile wastewater treatment trains near Dhaka, Bangladesh. Submitted to Water Practice and Technology (IWA Publishing).

LICENCE
Creative Commons Attribution 4.0 International (CC BY 4.0).

CONTACT
Kazy Mohammad Iqbal Hossain, Bangladesh University of Professionals, Dhaka. iqbalwrdbuet@gmail.com
