import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import {
    Grid,
    Button,
    TextField,
    CircularProgress,
} from "@mui/material";
import MuiAlert from '@mui/material/Alert';

import deviceCodeService from "../../services/device-code";
import GridContainerErrors from "../grid-container-errors";
import ConfigLogo from "../config-logo";
import { useDispatch } from "react-redux";
import actionCreators from "../../actions/action-creators";

const useStyles = makeStyles((theme) => ({
    textField: {
        width: "100%",
        "& .MuiInputBase-root": {
            color: theme.palette.lightGreyText.main,
        },
        "& .MuiInputAdornment-root .MuiTypography-colorTextSecondary": {
            color: theme.palette.greyText.main,
        },
        "& MuiFormControl-root": {
            color: theme.palette.lightGreyText.main,
        },
        "& label": {
            color: theme.palette.lightGreyText.main,
        },
        "& .MuiInput-underline:after": {
            borderBottomColor: "green",
        },
        "& .MuiOutlinedInput-root": {
            "& fieldset": {
                borderColor: theme.palette.greyText.main,
            },
        },
    },
    logoContainer: {
        textAlign: 'center',
        marginBottom: '16px',
        position: 'relative',
    },
    infoLabel: {
        position: 'absolute',
        top: '8px',
        right: '8px',
        color: theme.palette.greyText.main,
        textDecoration: 'none',
        '&:hover': {
            color: theme.palette.primary.main,
        },
    },
}));

/**
 * Dialog component to display a consent screen for claiming a device code
 */
const DialogDeviceClaimConsent = ({ open, onClose }) => {
    const dispatch = useDispatch();
    const classes = useStyles();
    const { t } = useTranslation();

    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errors, setErrors] = useState([]);

    // Get device code from Redux store
    const storeDeviceCode = useSelector((state) => state.device.deviceCode);

    const deviceCodeId = storeDeviceCode?.id;
    const deviceCodeSecretBoxKey = storeDeviceCode?.secretBoxKey;

    const handleAccept = async () => {
        if (!deviceCodeId || !deviceCodeSecretBoxKey) {
            setErrors([t("MISSING_DEVICE_CODE_INFORMATION")]);
            return;
        }

        setProcessing(true);
        setErrors([]);

        try {
            await deviceCodeService.claimDeviceCode(deviceCodeId, deviceCodeSecretBoxKey);
            setSuccess(true);
            // Auto-close dialog after successful claim
            setTimeout(() => {
                handleClose();
            }, 2000);
        } catch (err) {
            setErrors([t("DEVICE_CODE_CLAIM_FAILED") + ": " + (err.message || JSON.stringify(err))]);
        } finally {
            setProcessing(false);
        }
    };

    const handleClose = () => {
        dispatch(actionCreators.clearDeviceCode());
        setProcessing(false);
        setSuccess(false);
        setErrors([]);
        onClose();
    };

    const handleCancel = () => {
        handleClose();
    };

    // Don't render if no device code information
    if (!deviceCodeId || !deviceCodeSecretBoxKey) {
        return null;
    }

    return (
        <Dialog
            fullWidth
            maxWidth="sm"
            open={open}
            onClose={handleCancel}
            aria-labelledby="device-claim-dialog-title"
            aria-describedby="device-claim-dialog-description"
        >
            <DialogTitle id="device-claim-dialog-title">
                {t("DEVICE_CODE_CLAIM_TITLE")}
            </DialogTitle>
            
            <DialogContent>
                <div className={classes.logoContainer}>
                    <ConfigLogo configKey="logo" defaultLogo="img/logo.png" height="60px" />
                    <a 
                        href="https://psono.com/" 
                        target="_blank" 
                        rel="noopener" 
                        className={classes.infoLabel}
                    >
                        <i className="fa fa-info-circle" aria-hidden="true" />
                    </a>
                </div>

                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            className={classes.textField}
                            variant="outlined"
                            margin="dense" 
                            size="small"
                            id="device_code_id"
                            label={t("DEVICE_CODE")}
                            InputProps={{
                                readOnly: true,
                                multiline: true,
                            }}
                            name="device_code_id"
                            autoComplete="off"
                            value={deviceCodeId}
                        />
                    </Grid>

                    {!success && (
                        <Grid item xs={12}>
                            <MuiAlert
                                severity="warning"
                                style={{
                                    marginBottom: "5px",
                                    marginTop: "5px",
                                }}
                            >
                                {t("IT_APPEARS_THAT_YOU_WANT_TO_CONNECT_DEVICE")}
                            </MuiAlert>
                        </Grid>
                    )}

                    {success && (
                        <Grid item xs={12}>
                            <MuiAlert
                                severity="success"
                                style={{
                                    marginBottom: "5px",
                                    marginTop: "5px",
                                }}
                            >
                                {t("DEVICE_CODE_CLAIMED_SUCCESSFULLY")}
                            </MuiAlert>
                        </Grid>
                    )}

                    <GridContainerErrors 
                        errors={errors} 
                        setErrors={setErrors} 
                        style={{ marginTop: "5px" }}
                    />
                </Grid>
            </DialogContent>

            <DialogActions>
                {!success && (
                    <>
                        <Button
                            onClick={handleCancel}
                            disabled={processing}
                            color="inherit"
                        >
                            {t("CANCEL")}
                        </Button>
                        <Button
                            onClick={handleAccept}
                            variant="contained"
                            color="primary"
                            disabled={processing}
                            startIcon={processing ? <CircularProgress size={20} /> : null}
                        >
                            {processing ? t("PROCESSING") : t("APPROVE")}
                        </Button>
                    </>
                )}
                {success && (
                    <Button
                        onClick={handleClose}
                        variant="contained"
                        color="primary"
                    >
                        {t("CLOSE")}
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default DialogDeviceClaimConsent;