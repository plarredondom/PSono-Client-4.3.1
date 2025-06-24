import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useParams, useHistory } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";

import {
    Grid,
    Button,
    TextField,
    CircularProgress,
} from "@mui/material";
import MuiAlert from '@mui/material/Alert';

import deviceCodeService from "../../services/device-code";
import GridContainerErrors from "../../components/grid-container-errors";
import ConfigLogo from "../../components/config-logo";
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
    centerContainer: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressBox: {
        maxWidth: '600px',
        width: '100%',
        padding: '20px',
        margin: 'auto',
        borderRadius: '4px',
        backgroundColor: theme.palette.blueBackground.main,
        color: theme.palette.lightGreyText.main,
    }
}));

/**
 * Component to display a consent screen for claiming a device code
 */
const DeviceClaimConsent = (props) => {
    const dispatch = useDispatch();
    const classes = useStyles();
    const { t } = useTranslation();
    const history = useHistory();

    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errors, setErrors] = useState([]);

    // Get device code from store or URL params
    const storeDeviceCode = useSelector((state) => state.device.deviceCode);
    const { deviceCode: urlDeviceCode, deviceCodeSecretBoxKey: urlDeviceCodeSecretBoxKey } = useParams();

    const deviceCodeId = storeDeviceCode && storeDeviceCode.id ? storeDeviceCode.id: urlDeviceCode;
    const deviceCodeSecretBoxKey = storeDeviceCode && storeDeviceCode.secretBoxKey
        ? storeDeviceCode.secretBoxKey
        : urlDeviceCodeSecretBoxKey;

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
        } catch (err) {
            setErrors([t("DEVICE_CODE_CLAIM_FAILED") + ": " + (err.message || JSON.stringify(err))]);
        } finally {
            setProcessing(false);
        }
    };

    const handleCancel = () => {
        dispatch(actionCreators.clearDeviceCode());
        history.push("/");
    };

    const renderContent = () => {
        if (!deviceCodeId || !deviceCodeSecretBoxKey) {
            return (
                <>
                    <Grid container>
                        <Grid item xs={12} sm={12} md={12}>
                            <h4 className={classes.title}>{t("ERROR")}</h4>
                        </Grid>
                    </Grid>
                    <Grid container>
                        <Grid item xs={12} sm={12} md={12}>
                            <MuiAlert
                                severity="error"
                                style={{
                                    marginBottom: "5px",
                                    marginTop: "5px",
                                }}
                            >
                                {t("MISSING_DEVICE_CODE_INFORMATION")}
                            </MuiAlert>
                        </Grid>
                    </Grid>
                    <Grid container>
                        <Grid item xs={12} sm={12} md={12} style={{ marginTop: "5px", marginBottom: "5px" }}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleCancel}
                                type="submit"
                                style={{ marginRight: "10px" }}
                            >
                                {t("BACK")}
                            </Button>
                        </Grid>
                    </Grid>
                    <GridContainerErrors errors={errors} setErrors={setErrors} />
                </>
            );
        }

        return (
            <>
                <Grid container>
                    <Grid item xs={12} sm={12} md={12}>
                        <h4>{t("DEVICE_CODE_CLAIM_TITLE")}</h4>
                    </Grid>
                </Grid>
                <Grid container>
                    <Grid item xs={12} sm={12} md={12}>
                        <TextField
                            className={classes.textField}
                            variant="outlined"
                            margin="dense" size="small"
                            id="device_code_id"
                            label={t("DEVICE_CODE")}
                            InputProps={{
                                multiline: true,
                            }}
                            name="device_code_id"
                            autoComplete="off"
                            value={deviceCodeId}
                        />
                    </Grid>
                </Grid>
                {!success && (<Grid container>
                    <Grid item xs={12} sm={12} md={12}>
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
                </Grid>)}
                {!success && (<Grid container>
                    <Grid item xs={12} sm={12} md={12} style={{ marginTop: "5px", marginBottom: "5px" }}>
                        {processing ? (
                            <CircularProgress size={24} />
                        ) : (
                            <>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={handleAccept}
                                    type="submit"
                                    style={{ marginRight: "10px" }}
                                    disabled={processing || success}
                                >
                                    {t("APPROVE")}
                                </Button>
                                <Button
                                    variant="contained"
                                    color="inherit"
                                    onClick={handleCancel}
                                    disabled={processing || success}
                                >
                                    {t("CANCEL")}
                                </Button>
                            </>
                        )}
                    </Grid>
                </Grid>)}

                {success && (
                    <Grid container>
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
                    </Grid>
                )}

                <GridContainerErrors style={{marginTop: "5px"}} errors={errors} setErrors={setErrors} />
            </>
        );
    };

    return (
        <div className={classes.centerContainer}>
            <div className={classes.progressBox}>
                <ConfigLogo configKey={'logo'} defaultLogo={'img/logo.png'} height="100%" />
                <a href="https://psono.com/" target="_blank" rel="noopener" className="infolabel">
                    <i className="fa fa-info-circle" aria-hidden="true" />
                </a>
                {renderContent()}
            </div>
        </div>
    );
};

export default DeviceClaimConsent;

